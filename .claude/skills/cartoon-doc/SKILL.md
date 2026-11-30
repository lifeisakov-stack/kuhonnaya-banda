---
name: cartoon-doc
description: Длинные рисованные документалки 16:9 в формате «Every … Explained» (референс — Econ in a Nutshell «Every Money Laundering Technique Explained», 1,7 млн просмотров при 7,8 тыс. подписчиков) — стик-фигурки с огромной круглой головой, детальные фоны тушью, приглушённая палитра, титры-цифры внизу, один спокойный диктор без музыки, жёсткие склейки по ~4 с, список из N пронумерованных схем/способов. Используй, когда дают ссылку на такой ролик и просят «сделай такой же», «в этом стиле», «объясни X как в том видео», «every … explained», «9 способов…», «документалка с человечками», или просят следующий выпуск серии.
---

# cartoon-doc — рисованная документалка «Every X Explained»

Всё делается кодом на ките: движок `production/_kit/ink/` (Remotion, SVG), без генерации картинок. Генерация ИИ-картинок не нужна (на бесплатном ElevenLabs кредитов не хватит даже на 10% сцен), стиль повторяется векторной графикой тушью.
Первый ролик и полный пример: `production/money-laundering/`, сценарий `scripts/2026-11-30-otmyvanie-deneg.md`, разбор референса `analysis/2026-11-30-econ-nutshell-money-laundering.md`.

**Всё сохранять в репозиторий без напоминаний**: сценарий, script.json, правки движка (сразу в `_kit/ink/`), уроки — коммит и пуш в рабочую ветку после каждого этапа. Готовое видео в 720p — в `видео/<название>/` (mp4 < 100 МБ + README).

## Формат (повторять в точности)
| Параметр | Значение |
|---|---|
| Кадр | 16:9; мастер 1920×1080 (`InkHD`), выдача 1280×720 (`Ink`), 30 fps |
| Длина | 9–12 мин, ~1500 слов RU (~150 сцен) |
| Монтаж | одна фраза = один план = одна сцена; **только жёсткие склейки**; камера в каждом плане медленно едет (`in/out/l/r/up/static`) |
| Звук | один диктор, спокойный, уверенный, лёгкая интрига; **без музыки и SFX** |
| Персонажи | стик-фигурки с огромной круглой головой (~40% роста), две точки-глаза, без носа, тонкие чёрные руки-ноги, кисти-кругляши; роль задаёт одежда |
| Фоны | детальные, тушь + штриховка, грязь на стенах, лампы с тёплым светом; цветокор: бирюзовые тени, тёплый центр, сильная виньетка, зерно бумаги |
| Титры | **только цифры и названия блоков**: белый узкий жирный (Oswald для RU, Anton для EN), толстая чёрная обводка, по центру внизу, ~12% высоты кадра. Субтитров речи нет |

## Структура сценария (шаблон)
1. **Холодное открытие 0:00–0:35** — реальный кейс с одной физической деталью (коробки под размер окошка кассира) → большая цифра-титр → развязка.
2. **Определение + крючок**: «Способов десятки. Есть простые, есть хитрые. Но слабое место есть у каждого. Пройдём от старого к новому. Спойлер: …» (спойлер открывает петлю, закрыть в финале).
3. **Зачем это вообще** — яркий анекдот-факт (резинки Эскобара, крысы).
4. **Механика в 3 шага** с титрами `1. …`, `2. …`, `3. …` + неожиданный факт (миф о происхождении термина — потом кольцо).
5. **N блоков «Схема номер N»** (8–10): титр `#N НАЗВАНИЕ` → как работает на бытовом примере на «ты» → отдельной фразой **«Слабое место? …»** → реальный кейс с цифрой-титром. Посередине — вопрос в комментарии («А ты как думаешь? Напиши, потом сверимся»).
6. **Финал**: «Какая лучшая? Никакая. Потому что…» → исторический кейс-кольцо → глобальная статистика.
7. **Почему это важно** + ироничная фраза, переносящая тему в жизнь зрителя + «Подписывайся».

Правила: текст своими словами (структуру и кейсы повторяем, чужой текст — нет); цифры только из источников, список источников — в `scripts/<дата>-<slug>.md`; числа в `text` писать словами (так их читает TTS), аббревиатуры — как произносятся («эйч-эс-би-си»). Сценарий обязательно через `script-critic` (средний ≥ 4.3).

## Конвейер
```bash
bash production/_kit/new_video.sh <slug> --ink            # проект с ink-движком и примером script.json
cd production/<slug>
# 1) script.json — сцены (формат ниже); python3 scripts/timings.py
# 2) озвучка в фоне (~6× медленнее реального времени на 4 CPU, ~90 мин на 10 мин речи):
nohup python3 scripts/tts_narrator.py > tts.log 2>&1 &     # VoiceDesign-эталон → клон на все реплики
# 3) QA-кадры всех сцен, пока идёт озвучка (замедляет её, но ждать дольше):
SCALE=0.375 CHROME=/opt/pw-browsers/chromium COMP=Ink node scripts/stills_multi.mjs 0.6
# 4) после озвучки:
python3 scripts/pace.py 1.2; python3 scripts/timings.py      # темп как в референсе (~150 слов/мин)
ASR_LANG=ru python3 scripts/verify_asr.py s001 s050 s100      # выборочно; полный прогон — не параллельно с рендером
COMP=Ink nohup bash scripts/render_chunks.sh > render.log 2>&1 &   # → out/video_720p.mp4
```
TTS в новой сессии: `pip install torch --index-url https://download.pytorch.org/whl/cpu && pip install qwen-tts soundfile faster-whisper && pip install --force-reinstall --no-deps torchaudio --index-url https://download.pytorch.org/whl/cpu`. Голос: env `VOICE` (описание), `REF_TEXT`, `SEED`, `LANG_TTS` (Russian/English). Эталон лежит в `tts_out/ref.wav` — для серии копируй один и тот же эталон во все выпуски.

## Формат сцены в script.json
```json
{"id":"s006","text":"…текст диктора…","set":"map_am","cap":"$880 000 000","cam":"in",
 "cast":[{"k":"thug","x":560,"y":930,"s":1.25,"pose":"carry","walk":[380,760],"face":1,"mouth":"smile","brows":"angry","item":"box","seed":2}],
 "props":[{"k":"cheque","x":960,"y":760,"s":2,"slide":[-200,0]}],
 "map":{"routes":[["mx","us","#7dd36b"]],"pins":["mx","us"]}, "extra":0.5}
```
- Координаты в пространстве 1920×1080; `y` — линия ног. Пол в интерьерах ~760–880. Актёры автоматически ×1.28 (`ACTOR_SCALE`) и сортируются по `y` (кто ниже, тот ближе).
- `walk:[x0,x1]` — идёт за время сцены (ноги, руки, покачивание). `facing: left|right|front|back`. `extra` — доп. секунды тишины.
- Флаги сетов передаются прямо в сцену: `stacks`, `dark`, `evening`, `same`, `cars`, `open`, `broken`, `coinsin`, `towers`, `circle`, `glow`, `car`, `certificate`, `swallow`, `pricetag`, `rich`, `routes`, `slice`, `trail`, `books`, `chain`, `closed`, `alarm`, `warm`, `lamp`, `banker`, `bucket`, `sepia`, `gavel`.

**Сеты** (`src/ink/sets.tsx`): bank teller counter_top tellers city_dusk map_am map_world map_eu globe meeting split evidence vault corridor basement shop office80 desk_top mansion taxoffice steps3 bank_door pipes villa_car laundromat street1930 newsroom carwash oldbook street_shops register traffic pizzeria chalkboard storeroom bank_night ants form parking citymap bank_desk monitor street_day casino cage blackjack control domecam monitorwall casino_entrance port containers container_open invoice ocean_plane customs backroom dock_trucks podium scales empty_office mailbox dolls paperchain paperstorm island harbor fog office_dark office_day gallery four_panels auction skyline_kl govbuilding yacht yacht_dock filmset cinema court bank_small waiting report newspapers alley shopcounter crates home_door hacker_room border_coins tunnel apartment_door rocketchart city_night office1930 party1930 prison cashwave cashpile scales_justice three_doors cardhouse restaurant street_night study.
Передний план (столы, прилавки поверх актёров) — `FRONT` в том же файле: office_dark office_day office1930 office80 taxoffice bank_desk register shopcounter study cage teller shop.

**Персонажи** (`k`): thug hood teller woman man old kid banker official detective boss accountant clerk cop helper worker cook dealer guard reporter broker masked director waiter gangster agent narrator.
**Позы**: stand walk point shrug carry hold wave think cheer sit write type push handout peek stamp. Доп.: `shades`, `hat`, `stripes`, `unmask`, `sitback`.
**Предметы** (`item` в руке или `props`): box openbox cash dirtycash dirtybag bag hockeybag briefcase bags cheque paper ledger glowbook magnifier flashlight whistle camera glass chips envelope qmark arrow bigx cashstacks rubberbands tally slips cuffs rat puddle candle pizzastack sack pen signature papers confetti flash coins goldcoins giftcards balance taxform redflag barrow gavel.

Нужен новый сет, персонаж или предмет — добавляй в `production/_kit/ink/src/ink/` (и в проект), блоки для сборки — `blocks.tsx` (Sky, Wall, Floor, Window, Shelf, Frame, Door, HangLamp, DeskLamp, Desk, Plant, Column, Counter, Monitor, Car, Building, Skyline, Shop, StreetLamp, Container, Crane, Water, Ship, Chandelier).

## QA перед рендером (обязательно)
1. Контакт-листы всех сцен (кадр на 60%) → смотреть глазами каждую.
2. Типовые ошибки первого прогона: человек стоит **перед** прилавком/столом, хотя должен быть за ним (→ в `FRONT`); предметы на столе-сверху (`desk_top`) слишком мелкие (s ≥ 3); чек/лист в поднятой руке закрывает голову (поза `hold`, а не `cheer`); машины и мебель пересекают персонажей.
3. После рендера — тайлы `ffmpeg -vf fps=1/13,scale=384:-1,tile=6x6` и `volumedetect`; Whisper-сверка реплик (`verify_asr.py`).

## Уроки прогонов
- 2026-11-30, «Отмывание денег» (первый прогон): YouTube из облака не отдаёт видео (bot-check), но отдаёт info.json, **автосубтитры json3** (прямой URL из `automatic_captions`) и раскадровку `sb0` — этого хватает для полного разбора текста и стиля. Кредитов ElevenLabs (free, 10k) на 150 картинок нет → стиль сделан SVG-движком; лучше заранее рассчитывать на код, а не на генерацию.
- Озвучка — самый долгий этап (~35 с CPU на реплику): запускать сразу после утверждения текста, всё остальное делать параллельно. Если правишь текст реплики после озвучки — удали её wav и перезапусти `tts_narrator.py` (он доозвучит недостающие).
- Qwen3-TTS клон говорит медленно (~118 слов/мин против 165 у референса): после озвучки обязательно `scripts/pace.py 1.2` (обрезка тишины + atempo, оригиналы в `tts_out/raw/`). Итог 11:41 при 1540 словах — как у оригинала (11:11).
- Рендер на 4 CPU: ~8 кадров/с при `CONC=4`, если больше ничего не запущено (11-минутный ролик ≈ 45 мин). Whisper-проверка параллельно с рендером роняет скорость до ~1 кадр/с, поэтому их нельзя запускать одновременно.
- Главы ролика из `timings.json` совпали с главами референса с точностью ±6 с, значит ритм «одна фраза = один план» воспроизводится правильно.
- Перебирать клиенты yt-dlp ради обхода проверки YouTube нельзя (действие блокируется); бери info.json, который уже сохранил `fetch.sh`.
- Шрифт титров, загружаемый через `staticFile`, иногда не успевал подгрузиться в фоновых вкладках Chrome (`delayRender "Oswald"` висел 58 с), и куски рендера молча пропадали. Теперь шрифт встроен в base64 (`scripts/embed_capfont.py` → `src/ink/capFont.ts`), а `render_chunks.sh` останавливается с `FAILED`, если кусок не собрался.
- Голос после клона тихий (−22 дБ): перед выкладкой прогоняй `loudnorm=I=-14:TP=-1.5` (см. README ролика).
