# Yesterlings #1 — промпты для Qwen-Image (16:9)

Где генерировать: Qwen-Image (`Qwen/Qwen-Image-2512` на Hugging Face, chat.qwen.ai → генерация картинок, или DashScope API). Соотношение 16:9, без текста на картинке (текст накладывается при монтаже).
Файлы складывать как `production/yesterlings/ep01/img/NNN.png`, где NNN — номер строки озвучки (000–055, см. `lines.json`); кадр без картинки останется текстовой карточкой.

**Префикс (вставлять в начало КАЖДОГО промпта без изменений):**
`flat 2D vector storybook illustration, thick dark-brown outlines, muted earthy palette with parchment tones and a single deep red accent, soft grain texture, cinematic composition, no text, no letters. Main character: a cute small bean-shaped character in a brown hood with a little tuft on top, round pale face, dot eyes with white highlights, rosy cheeks.`

| № | Строка | Сцена (дописать после префикса) |
|---|---|---|
| 000 | 0:00 | Night, inside a tiny medieval peasant hut, a candle, a newborn bean-shaped baby in a wooden cradle; through the small window the dark silhouette of a plague doctor with a beaked mask |
| 001 | 0:12 | Close-up of the bean-shaped baby in a wooden cradle, warm candlelight, cozy but fragile |
| 002 | 0:20 | Aged parchment background with a small hourglass with red sand in the center, storybook title page mood (leave empty space for text) |
| 003 | 0:24 | Hand-drawn parchment map of an English medieval village from above: strip fields, small church, watermill, forty huts, one large manor house highlighted in red |
| 004 | 0:36 | The bean character as a peasant standing in front of a big stone manor house, a long iron chain running from his hut to the manor |
| 005 | 0:52 | Ten small peasant children figures in a row on a village path, four of them faded and transparent like ghosts |
| 007 | 1:24 | Five-year-old bean character herding a flock of geese on a muddy village green, morning light |
| 008 | 1:32 | Montage-style scene: the young bean character scaring crows with a sling, carrying firewood and water buckets |
| 009 | 1:42 | Peasants working in the lord's wheat field while a well-dressed steward watches from a horse |
| 010 | 1:58 | A sack of grain being emptied, one tenth of the grain poured into a church basket held by a priest |
| 012 | 2:20 | A big iron pot of pottage bubbling over an open hearth inside the hut, cabbage, oats, peas and beans around |
| 013 | 2:38 | A cute pink pig with a little wooden name sign, the bean character hugging it |
| 014 | 2:48 | A medieval wooden ship docking at a small English port, rats climbing down the mooring ropes, ominous summer sky |
| 016 | 3:14 | Parchment map of England with a dark red stain spreading from the south coast toward London |
| 017 | 3:24 | Village street with several wooden doors marked with red crosses, empty, foggy |
| 018 | 3:38 | Village crowd of small figures, a third of them fading away, overcast sky |
| 019 | 3:52 | An empty wooden cradle in a dim hut, a single beam of light, sorrowful |
| 020 | 4:00 | Eight-year-old bean character looking directly at the viewer, worried, empty village behind |
| 021 | 4:12 | Vast empty fields overgrown with weeds, abandoned plough, no people |
| 022 | 4:20 | A lonely lord in fine clothes standing in the middle of a huge empty field, far away the young bean character with a sickle lit by a ray of sunlight |
| 023 | 4:34 | Peasants walking away from one village toward another along a road, small gold coins floating above them |
| 024 | 4:48 | A medieval king on a throne holding a large scroll with a red wax seal |
| 026 | 5:12 | A confused medieval guard standing alone in an empty village street |
| 029 | 5:40 | Peasant wedding at a small stone church, the bean character and bride, a coin being handed to the lord's steward |
| 032 | 6:10 | Inside the hut by the warm hearth, the bean family with three small children, one small wooden cross by the wall |
| 034 | 6:42 | A tax collector with a long scroll and a coin box knocking at the hut door |
| 036 | 7:08 | Villagers chasing tax collectors out of a village in Essex, 1381, pitchforks raised |
| 037 | 7:18 | A large crowd of peasants with pitchforks and banners marching toward a distant medieval London, burning papers |
| 038 | 7:34 | The adult bean character at a crossroads: left road leads to smoke over London, right side shows his field and two children |
| 041 | 8:16 | The bean character harvesting wheat alone, distant smoke on the horizon |
| 043 | 8:36 | A burning parchment scroll turning to ash, ash blown away by the wind |
| 045 | 9:16 | Old bean character with grey eyebrows sitting by the hearth, tired but peaceful |
| 046 | 9:24 | Close-up of old weathered hands holding a wooden bowl |
| 047 | 9:36 | A cow being led away from the hut toward the manor house by the steward |
| 048 | 9:52 | The same hut as in shot 000, same candle and cradle, a newborn baby girl, but warm golden light and no plague doctor in the window |
| 050 | 10:10 | Warm hearth glow inside the hut, the cradle, quiet and hopeful |
| 052 | 10:22 | Three parchment cards side by side: a Roman legionary helmet, a Viking ship, Mount Vesuvius erupting; the bean character shrugging in front |

*Номера строк сверить с `lines.json` после озвучки — если реплик больше/меньше, сдвиг на 1–2.*
