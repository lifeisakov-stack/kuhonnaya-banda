# Упаковка для YouTube (США): What If You Were the Last Man on Earth?

## Название: топ-3
| # | Название | Символов | Любопытство | Ясность | «Про меня» | Конкретика | Итог |
|---|---|---|---|---|---|---|---|
| 1 | **What If You Were the Last Man on Earth?** | 40 | 5 | 5 | 5 | 4 | **4.75** |
| 2 | You're the Last Man on Earth. Now What? | 39 | 5 | 5 | 5 | 3 | 4.5 |
| 3 | 4 Billion Men Vanished… Except You | 34 | 5 | 4 | 5 | 5 | 4.75 |

Основное — №1: так ищут формат «What If» в США, и название дословно совпадает с последней фразой ролика. №3 — для A/B-теста в «Test & Compare».

## Описание (вставить целиком)
```
Overnight, every man on Earth vanishes. All 4 billion of them. Except you.
At first it sounds like a dream… until reality kicks in.

What happens to the power grid, the trucks, the planes and the army when nearly every man disappears at once? How would humanity survive with just ONE man left? And what would your life actually look like: a king, a lab rat, or a prisoner on a secret island?

In this animated What If, we follow the last man on Earth from the morning everyone disappears to the day he becomes the Father of Humanity.

⏱️ Chapters
0:00 2,000 women and one baseball bat
0:13 The morning every man vanished
1:21 You are the last man on Earth
1:38 Reality kicks in: blackouts and empty shelves
2:37 The one problem nobody can fix
2:57 The government knock
3:35 Your new job: save the species
4:12 Things get dangerous
4:34 The secret island
4:54 The great escape (in a dinosaur costume)
5:38 A new generation
6:14 50 years later
6:41 Dream or nightmare?

💬 Would being the last man on Earth be a dream or a nightmare? Tell me in the comments!
🔔 Subscribe for a new animated What If every week.

This is a fictional thought experiment. Workforce figures are rounded estimates for storytelling.

#WhatIf #Animation #LastManOnEarth
```

> Первые 3 хэштега YouTube показывает над названием, поэтому в описании их ровно три.

## Теги (поле «Теги» в YouTube Studio)
```
what if, what if you were the last man on earth, last man on earth, what if all men disappeared, what if every man vanished, what if scenario, animated what if, hypothetical, animation, animated story, thought experiment, end of the world, survival, what would happen if, cartoon explainer
```

## Хэштеги (все варианты, в описание брать до 3)
`#WhatIf` `#Animation` `#LastManOnEarth` `#Hypothetical` `#WhatIfScenario` `#AnimatedStory` `#Shorts` (только для нарезок)

## Закреплённый комментарий
```
Real question: would you rather be the last man on Earth… or one of the 2,000 people chasing him? 👇
```

## Обложка (готовые файлы 1280×720)
- **`thumbnail-A-main.jpg` — основная.** Огромный перепуганный герой с битой, за ним несётся толпа с сердечками в глазах. Текст `MEN LEFT:` + гигантская красная `1`, жёлтая стрелка на героя. Читается даже в миниатюре 160×90.
- **`thumbnail-B-test.jpg` — для A/B (YouTube «Test & Compare»).** Земля, вокруг исчезнувшие мужчины, герой в красном кольце на макушке планеты. Текст `4 BILLION ⬇ 1`.
- Исходник: `production/last-man/src/Thumb.tsx`. Пересобрать: `npx remotion still src/index.ts ThumbA thumbs/ThumbA.png`.

## Shorts (9:16, 30–55 с)
1. 0:00–0:55 — крючок + «все мужчины исчезли» → «ты последний».
2. 4:54–5:38 — побег в костюме динозавра → ветер сдувает голову.
3. 3:35–4:12 — «новая работа: спасти вид» (самый смешной кусок).
В конце каждой: «Full video on the channel».

## Настройки загрузки
- Категория: **Film & Animation** (или Entertainment). Язык: English (United States).
- Аудитория: **Not made for kids**: тема донорства и взрослый юмор.
- Время публикации для США: пт–сб, 12:00–15:00 ET.

## Промпты для Nano Banana (Gemini)
Прикрепи `thumbnail-A-main.jpg` как референс (персонаж и стиль), потом вставь промпт.

**A — паническое бегство (основная):**
```
YouTube thumbnail, 16:9, 1280x720, bold flat 2D vector cartoon style like the attached reference. Keep the SAME main character: round jet-black head, big white googly eyes with brown irises, spiky black hair, bright red hoodie with white drawstrings, dark jeans. He is in the left half of the frame, huge, from the waist up, sprinting toward the camera and looking back over his shoulder in pure panic: eyes wide, mouth open in a scream, sweat drops flying, gripping a wooden baseball bat. Behind him on the right, a massive stampede of hundreds of cartoon women with the same round black heads, colorful dresses, pink heart-shaped eyes and huge grins, arms stretched forward, running straight at him, dust clouds, motion lines. Setting: city street at night under a giant glowing full moon, fiery orange-pink-purple sky, warm orange rim light around the hero, dark vignette. Big bold text top right, white with thick black outline and drop shadow: "MEN LEFT:" and below it a giant red "1" with black outline. Thick yellow curved arrow from the "1" to the hero. High contrast, saturated colors, clean shapes, sharp, readable at small size. No other text, no watermark, no logos.
```

**B — 4 миллиарда → 1 (для A/B-теста):**
```
YouTube thumbnail, 16:9, 1280x720, flat 2D vector cartoon style like the attached reference. Planet Earth in deep space on the left, surrounded by a ring of faded, ghost-like tiny grey men disappearing into sparkles. On top of the planet stands one tiny cartoon man with a round black head, big googly eyes and a red hoodie, hands on his head in shock, glowing, circled by a thick red ring. Right side: bold white text "4 BILLION" with black outline, a yellow arrow pointing down, and a giant glowing red "1" with black outline. Dark starry background, high contrast, clean, readable at small size. No other text, no watermark.
```

Если Nano Banana искажает буквы: сгенерируй без текста (уберите строки про текст и добавь `no text`), а надписи наложи в Canva шрифтом Montserrat Black.
