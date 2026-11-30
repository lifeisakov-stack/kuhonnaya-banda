---
name: what-if-time-machine
description: Делает готовый анимированный ролик «What If…» в стиле стикмена с машиной времени (как наш «What If You Traveled One Billion Years Into the PAST?», он сам повторяет стиль вирусного «…Into the Future?», 977 тыс. просмотров) — EN + RU, озвучка, субтитры, счётчик лет, погода и эффекты, рендер в mp4. Используй, когда просят «сделай как Billion Years», «ещё один what if», «в том же стиле / с тем же человечком», «машина времени», «что если ты…», или дают похожий ролик и тему.
---

# What If + машина времени: шаблон-конвейер

Эталон и источник кода — `production/what-if-1-billion-years-past/`. Там всё: сценарий-данные, озвучка, сборка звука, анимация Remotion (персонажи, 15 миров, эффекты). Новый ролик = **новый `lines.py` + новые сцены при необходимости**, остальное переиспользуется.
Стиль, палитра, эффекты: `production/what-if-1-billion-years-past/style.md`. Сценарий-эталон с источниками и упаковкой: `scripts/2026-11-30-billion-years-past.md`.

## Готовые ролики-эталоны
| Название | Длина | Проект |
|---|---|---|
| What If You Traveled One Billion Years Into the PAST? / Что если отправиться на миллиард лет в прошлое? | EN 8:23 · RU 9:05 | `production/what-if-1-billion-years-past/` |

## Шаги
1. **Тема.** Формат «What if you … ?» на «ты», маршрут из 8–10 «остановок» с растущим счётчиком (годы / км / градусы / дни), финал — поворот смысла + «на какой остановке ты бы вышел?». Факты только с источниками (правило CLAUDE.md).
2. **Каркас:** `bash .claude/skills/what-if-time-machine/scripts/new_episode.sh <slug>` (slug = название видео латиницей, например `what-if-you-lived-on-mars`).
3. **Сценарий** — в `production/<slug>/lines.py`: строка = реплика = кадр; поля `s` (сцена), `c` (счётчик), `en`, `ru`, `lab` [en, ru], `{слово}` = подсветка в субтитрах. Числа в тексте словами (для озвучки). 80–90 реплик ≈ 8 мин. Потом `python3 lines.py`, прогнать `script-critic` (≥ 4,3), записать `scripts/<дата>-<slug>.md` (таблица реплик, источники, упаковка).
4. **Сцены.** Сначала переиспользуй ключи `SC` из `anim/src/scenes.tsx` (room/cockpit_*/chapter/earth_*/village/snow/forest/savanna/jungle/desert/bare/sea/ancient/maps/gallery/clock/chain/final/outro…). Новые — добавляй в `scenes.tsx` из наборов (`*Set`), персонажей (`chars.tsx`: Hero, Robot, Pod, Ancient, звери) и эффектов (`fx.tsx`). Счётчик/подпись главы меняются в `ui.tsx` (`fmt`, `ChapterTitle`).
5. **Превью без звука:** `python3 build.py en` → `cd anim && node tools/stills.mjs en <scratch>/st 0.55` → листы → глазами: персонажи не обрезаны, плашки не налезают, туман не закрывает героев.
6. **Озвучка (локально, бесплатно):** `python3 tts.py en <scratch>/voice_en; python3 tts.py ru <scratch>/voice_ru` в фоне (Qwen3-TTS 1.7B, ≈25 с на реплику, **не рендерить параллельно** — замедляет в 3–6 раз). Проверка: faster-whisper на 5–8 репликах (грузить WAV через numpy).
7. **Сборка и рендер:** `python3 build.py <lang> <voice_dir> <scratch>/mix_<lang>.wav` (тайминг, музыка, SFX, `chapters_<lang>.txt`), затем
   `npx remotion render src/index.ts Episode-<lang> out.mp4 --props='{"lang":"<lang>"}' --concurrency=3 --crf=18` (~7 кадров/с) и `ffmpeg -i out.mp4 -i mix.wav -c:v copy -c:a aac -b:a 192k -shortest final.mp4`.
8. **Выдача пользователю:** сжать копию для телефона — `ffmpeg -i final.mp4 -c:v libx264 -crf 25 -preset medium -c:a aac -b:a 160k -movflags +faststart "<Название>_<LANG>.mp4"` (~90 МБ на 8 мин) и отправить через SendUserFile с `display: "attach"`. QA перед отправкой: ffprobe (длины видео и звука равны), volumedetect (пик < 0 дБ), лист кадров каждые ~20 с.

## Уроки прогонов
- 2026-11-30, Billion Years Past: (1) пользователь требует «один в один» — сравнивать кадры оригинала крупно (кроп 3–4× из `sb0`) и повторять пропорции героя (длинные тонкие ноги, квадратное худи с короткими рукавами, очки на макушке), детальную машину и кабину с контурами; «плоские пятна» он отверг. (2) Второй запрос — «эпично»: обязательно погода/частицы/лучи/туман/параллакс и спецэффекты на ключевых моментах (`fx.tsx`). (3) Файл 207 МБ пользователь не смог сохранить в приложении → всегда отдавать сжатую копию ~90 МБ с `+faststart`. (4) Создавать релизы GitHub из облачной сессии нельзя (403); видео в git не класть (CLAUDE.md) — отдавать файлом. (5) Английские подписи, вшитые в сцены (карты: «N. AMERICA», «EUROPE», «NOW»), — делать через `T(lang, en, ru)` (в эталоне уже исправлено, ролик RU отрендерен до правки).
