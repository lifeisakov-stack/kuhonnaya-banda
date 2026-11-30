# What If You Traveled One Billion Years Into the PAST? / Что если отправиться на миллиард лет в прошлое?

**Формат:** «что если» на «ты», 2D-анимация со стикменом, 7–8 мин, EN + RU.
**Референс:** «What If You Traveled One Billion Years Into the Future?» (канал OminiAM, 977 тыс. просмотров при 8,6 тыс. подписчиков, 13 мин, 19.10.2026). Мы повторяем **механику и визуальный язык** (машина времени, остановки-главы, счётчик лет в углу, робот-компаньон, плашки-подписи, субтитры с подсветкой, финальная галерея снимков, сетка «на какой остановке ты бы вышел?»), но меняем направление (прошлое вместо будущего), все факты и сцены, а героя, робота и машину рисуем своими. Почему так, см. `production/what-if-1-billion-years-past/style.md`.
**Источник правды:** `production/what-if-1-billion-years-past/lines.py` → `lines.json` (из него берут текст озвучка, субтитры и анимация).

## Главный вопрос и петли
- Вопрос (0:00): что ты увидишь, если провалиться на миллиард лет назад, остановка за остановкой?
- Приманка (0:15): «на последней остановке тебе будет нечем дышать», закрывается на ~6:40.
- Ружьё: робот «только пищит» → в конце впервые молчит → показывает снимки.
- Счётчик: «N YEARS AGO» меняется 9 раз (TODAY → 1 000 → … → 1 000 000 000).
- Мостики к зрителю: «твоего города здесь нет», «1–2 % твоей ДНК», «твоя ветка семьи», «твой позвоночник», финал «самый новый в очереди — это ты».
- Вовлечение: вопрос в середине («А ты бы заговорил с неандертальцем?») + финальная сетка остановок.

## Оценка (script-critic), итерация 2
| # | Критерий | Балл | Комментарий |
|---|---|---|---|
| 1 | Крючок | 5 | вопрос + «пути назад нет» + «нечем дышать» за 15 с |
| 2 | Главный вопрос | 5 | явно в первой фразе, ответ — весь маршрут |
| 3 | Спойлер-приманка | 4 | «не будет воздуха» показано (Земля сереет), закрыто в конце |
| 4 | Счётчик | 5 | 9 смен, катится цифрами, + циферблат в кабине |
| 5 | Петли | 4 | робот-пищалка → тишина → галерея; воздух; «где начинается всё» |
| 6 | Мостик | 5 | 5 мест (см. выше) |
| 7 | Аналогии/цифры | 4 | 300 млн < США, зуб = банан, 6 секунд до полуночи, аномалокарис = предплечье |
| 8 | Плотность | 4 | новая остановка каждые ~45–60 с, смена кадра каждые 4–6 с |
| 9 | Дуга | 4 | любопытство → восторг → страх (T. rex, астероид) → пустота → удушье → тепло финала |
| 10 | Вовлечение | 4 | вопрос в середине + выбор остановки |
| 11 | Финал | 5 | поворот смысла «цепочка выживших» + фраза для скриншота |
| 12 | Правдивость/упаковка | 4 | всё с источниками; название обещает то же, что даёт ролик |
| | **Среднее** | **4,4** | ≥ 4,3 — проходит |
Правки после 1-й итерации: убран прямой повтор шутки оригинала про «200 фото» (стало селфи с Homo erectus), смягчены спорные формулировки («предок» → «с таких созданий начался твой позвоночник»; «сотни тысяч лет извержений»; «может быть, самый важный навык»).

## Факты и источники
| Утверждение | Источник |
|---|---|
| ~300 млн человек около 1000 г. (меньше населения США ~340 млн) | оценки населения мира (McEvedy & Jones; UN HYDE), US Census 2025 |
| Викинги рубили дерево в Л'Анс-о-Медоуз в 1021 г. | Kuitems et al., *Nature* 601 (2022) |
| Мамонты на о. Врангеля до ~4 000 лет назад; пирамида Хеопса ~4 500 лет | Vartanyan et al. 1993; Dehasque et al. 2024 |
| Доггерленд соединял Британию с материком ~10 000 лет назад | Gaffney et al., *Europe's Lost World* (2009) |
| Гёбекли-Тепе ~11 600 лет; письменность ~5 200; Стоунхендж ~5 000 | Dietrich et al. 2012; Schmandt-Besserat; English Heritage |
| Неандертальцы исчезли ~40 000 лет назад; 1–2 % ДНК у неафриканцев | Higham et al., *Nature* 2014; Green et al., *Science* 2010 |
| Как минимум два других вида людей 50 тыс. лет назад (неандертальцы, денисовцы) | Reich et al. 2010 |
| Homo sapiens ~300 000 лет | Hublin et al., *Nature* 2017 (Джебель-Ирхуд) |
| Огонь в пещере Вандерверк ~1 млн лет | Berna et al., *PNAS* 2012 |
| Сутки ~23,5 ч в позднем мелу | de Winter et al., *Paleoceanography & Paleoclimatology* 2020 |
| Астероид ~10 км, исчезло ~75 % видов, выжили птицы | Alvarez et al. 1980; Schulte et al., *Science* 2010 |
| Великое вымирание ~252 млн лет, ~90 % морских видов, Сибирские траппы | Burgess et al., *PNAS* 2014 |
| Листрозавр — синапсид размером со свинью, с двумя клыками | Botha & Smith 2006 |
| 500 млн лет назад: на суше нет растений (первые наземные ~470 млн) | Morris et al., *PNAS* 2018 |
| Аномалокарис до ~40–50 см; ранние хордовые (Pikaia/Haikouichthys) ~3 см | Daley & Edgecombe 2014; Shu et al. 1999 |
| 1 млрд лет назад: сутки ~19 ч, Солнце тусклее (~92 %), Луна ближе | Meyers & Malinverno, *PNAS* 2018; Gough 1981 |
| Нет животных, микробные маты; кислорода слишком мало для дыхания человека | Lyons et al., *Nature* 2014 |
| Сапиенс в «сутках Земли» ≈ 300 тыс./4,54 млрд × 86 400 с ≈ 5,7 с | расчёт |

## Упаковка
- **EN title:** What If You Traveled One Billion Years Into the PAST?  · альт.: *I Went 1 Billion Years Back in Time*
- **RU:** Что если отправиться на миллиард лет в ПРОШЛОЕ?  · альт.: *Миллиард лет назад: на какой остановке ты бы вышел?*
- **Обложка:** стикмен в красном худи крупно по центру, за ним — T. rex и падающий астероид в оранжевом небе; слева снизу крупно белым `1 BILLION` / жёлтым `YEARS AGO.` (как в референсе: 2 строки, толстая обводка). RU: `МИЛЛИАРД` / `ЛЕТ НАЗАД.`
- **Описание (EN):** What if you stepped into a time machine and traveled one billion years into the past — with no way back? Stop by stop, you watch the world grow stranger: a Viking-age village, woolly mammoths, a Neanderthal in the trees, the asteroid that ended the dinosaurs, a planet with nothing green on land… and a last stop where you can't even breathe. Which stop would you get off at? 👇
- **Главы:** строятся автоматически из таймкодов `chapter`-сцен (см. `production/what-if-1-billion-years-past/chapters_<lang>.txt` после сборки).

## Текст EN (реплика = кадр)
| # | Сцена | Диктор | Плашка | Счётчик |
|---|---|---|---|---|
| 1 | intro | What if you stepped into a time machine and traveled {one billion} years into the {past}? |  |  |
| 2 | timeline | No way back. Only one direction: {backwards}. |  |  |
| 3 | timeline_stops | The machine can stop anywhere along the way. | STOP ANYWHERE |  |
| 4 | earth_spin | Every time the door opens, the world outside is {older}, stranger, and less ready for you. |  | 0 |
| 5 | earth_bare | And at the last stop, there won't even be enough {air} for you to breathe. |  |  |
| 6 | room_robot | Your only company is a tiny {robot}. |  |  |
| 7 | room_beep | It doesn't talk. It just {beeps}. |  |  |
| 8 | cockpit_lever | You climb in. You pull the {lever}. |  |  |
| 9 | cockpit_fast | Outside the window, the Sun starts racing {backwards} across the sky. |  |  |
| 10 | cockpit_blur | Faster and faster, until the days blur into one gray {flicker}. |  |  |
| 11 | chapter | The machine stops. {One thousand} years ago. | 1,000 YEARS | 1,000 |
| 12 | village | The first thing you notice is the {smell}. Wood smoke, animals, wet earth. |  |  |
| 13 | village_road | Your city isn't here. Where your street should be, there's a muddy {road} and a few wooden houses. | NO CITY YET |  |
| 14 | population | The whole planet holds about {three hundred million} people. Fewer than live in the United States today. | ~300,000,000 PEOPLE |  |
| 15 | village_night | At night, you look up, and freeze. |  |  |
| 16 | village_stars | With no electric lights anywhere, the {Milky Way} stretches across the sky like a river of light. | NO LIGHT POLLUTION |  |
| 17 | viking_map | Far across the ocean, right now, {Vikings} have already sailed to North America. |  |  |
| 18 | viking_map2 | Scientists dated the wood they cut there to the year {ten twenty-one}. | L'ANSE AUX MEADOWS · 1021 |  |
| 19 | village_photo | Your robot snaps a photo. {Beep.} But you've barely started. |  |  |
| 20 | scale | A thousand years is just a tiny sliver of this trip. You'll have to go {much} further. | 1,000 YEARS = 0.0001% OF THE TRIP |  |
| 21 | chapter | Ten thousand years ago. | 10,000 YEARS | 10,000 |
| 22 | snow | The door opens onto {snow}. The last Ice Age is only just letting go. |  |  |
| 23 | snow_mammoth | And something huge walks past. A {woolly mammoth}. |  |  |
| 24 | wrangel | Mammoths aren't close to extinct. A few will survive on an Arctic island until about {four thousand} years ago, after the pyramids were built. | WRANGEL ISLAND |  |
| 25 | doggerland | The sea is lower, too. You could walk from {Britain} to Europe on dry land. | DOGGERLAND |  |
| 26 | no_icons | No cities. No writing. Almost no {farms}. | NO CITIES|NO WRITING|NO FARMS |  |
| 27 | campfire | Just a few {million} people on the whole planet, hunting and gathering. |  |  |
| 28 | gobekli | And in what's now Turkey, they're raising giant carved stones: {Göbekli Tepe}. | GÖBEKLI TEPE |  |
| 29 | compare | It's older than Stonehenge. Older than the pyramids. Older than {writing} itself. | GÖBEKLI TEPE|STONEHENGE|PYRAMIDS|WRITING |  |
| 30 | snow_cold | Your robot beeps happily. You are {freezing}. Back inside. |  |  |
| 31 | chapter | Fifty thousand years ago. | 50,000 YEARS | 50,000 |
| 32 | forest | You step into a cold, open {forest}. And you're not alone. |  |  |
| 33 | forest_peek | Someone is watching you from the trees. Short, strong, with a wide nose and a heavy brow. |  |  |
| 34 | forest_meet | A {Neanderthal}. | NEANDERTHAL |  |
| 35 | species | Right now, your species shares the planet with at least {two} other kinds of humans. | SAPIENS|NEANDERTHALS|DENISOVANS |  |
| 36 | dna | And here's the strange part. If your family comes from outside Africa, about {one to two percent} of your DNA probably came from people like him. | ~1–2% NEANDERTHAL |  |
| 37 | forest_wave | You wave. He doesn't wave back. He just {stares}, and disappears. |  |  |
| 38 | forest_empty | In about ten thousand years, his kind will be {gone}. Would you have tried to talk to him? Tell me in the comments. |  |  |
| 39 | chapter | One million years ago. | 1 MILLION YEARS | 1,000,000 |
| 40 | savanna | Hot grassland. Tall grass. Lonely trees. |  |  |
| 41 | savanna_group | A group walks past. They look like people, but not like {you}. |  |  |
| 42 | savanna_erectus | They're {Homo erectus}. Your species won't appear for another seven hundred thousand years. | HOMO ERECTUS |  |
| 43 | fire | But look what they're carrying. {Fire.} |  |  |
| 44 | cave | In a cave in South Africa, scientists found burnt bones and ash about a {million} years old. | WONDERWERK CAVE |  |
| 45 | fire_why | Warm nights. Cooked food. Fewer predators. It may be the most important {trick} your family ever learned. |  |  |
| 46 | savanna_selfie | Your robot tries to take a {selfie} with them. They are not impressed. |  |  |
| 47 | chapter | Sixty-six million years ago. | 66 MILLION YEARS | 66,000,000 |
| 48 | jungle | Steaming air. Giant ferns. And a sound like a {truck}, breathing. |  |  |
| 49 | trex | {Tyrannosaurus rex.} | TYRANNOSAURUS REX |  |
| 50 | trex_teeth | You freeze. Its biggest teeth are as long as {bananas}. |  |  |
| 51 | day_length | Even the day is different. Earth spins a bit faster, so one day lasts about {twenty-three and a half} hours. | 1 DAY ≈ 23.5 HOURS |  |
| 52 | sky_star | Then you notice a new star in the sky. Bright. And getting {brighter}. |  |  |
| 53 | asteroid | It's not a star. It's an {asteroid}, about ten kilometers wide. | ~10 KM |  |
| 54 | impact | When it hits Mexico, about three out of four species will vanish, including every {dinosaur} that can't fly. | ~75% OF SPECIES |  |
| 55 | run | Your robot is beeping very, very {fast}. You run. |  |  |
| 56 | chapter | Two hundred and fifty million years ago. | 250 MILLION YEARS | 250,000,000 |
| 57 | map_today | You check the map, and realize all of the {continents} are missing. | TODAY |  |
| 58 | pangaea | They're all squeezed together into one giant supercontinent. {Pangaea}. | PANGAEA |  |
| 59 | desert | Outside, it's a hot, dry {desert}. Almost nothing moves. |  |  |
| 60 | volcano | You've arrived just after the worst disaster in Earth's history: the {Great Dying}. | THE GREAT DYING |  |
| 61 | volcano2 | Giant volcanoes in Siberia poured out lava and gas for hundreds of thousands of years. About nine in ten sea species {vanished}. | ~90% OF SEA SPECIES |  |
| 62 | lystro | But one survivor waddles by. A pig-sized animal with two tusks: {Lystrosaurus}. | LYSTROSAURUS |  |
| 63 | lystro2 | It's not a dinosaur. It's a distant cousin of the {mammals}. Your side of the family. | YOUR DISTANT COUSIN |  |
| 64 | desert_pause | Life almost ended here. It {didn't}. |  |  |
| 65 | chapter | Five hundred million years ago. | 500 MILLION YEARS | 500,000,000 |
| 66 | bare | You step out, and something is very wrong. There's nothing {green}. |  |  |
| 67 | bare_icons | No grass. No trees. Not even moss. Plants haven't reached the {land} yet. | NO GRASS|NO TREES|NO MOSS |  |
| 68 | bare_wind | Just rock, wind, and {silence}. |  |  |
| 69 | sea | All of life is in the {ocean}. Your robot dives in. |  |  |
| 70 | trilobites | The seafloor is crawling with {trilobites}. | TRILOBITES |  |
| 71 | anomalo | The top hunter is {Anomalocaris}, a swimmer with grabbing claws, about as long as your forearm. | ANOMALOCARIS |  |
| 72 | tinyfish | And darting between the rocks, a little swimmer smaller than your finger. Creatures like this are where your {backbone} began. | EARLY CHORDATE · ~3 CM |  |
| 73 | cockpit_last | The dial reads: last stop. {One billion} years. | LAST STOP | 1,000,000,000 |
| 74 | ancient | The door opens. The Sun looks a little {dimmer}. It gives off less light than today. |  |  |
| 75 | ancient_moon | The Moon is {closer}, so it looks bigger in the sky. |  |  |
| 76 | ancient_day | And the days are short. Sunrise to sunrise takes only about {nineteen} hours. | 1 DAY ≈ 19 HOURS |  |
| 77 | mats | There are no animals. Not one. Just slimy {microbes} coating the rocks in the shallows. | MICROBIAL MATS |  |
| 78 | gasp | You take a breath, and {can't}. The air holds far too little oxygen for you. | TOO LITTLE OXYGEN |  |
| 79 | inside_quiet | You scramble back in. The door shuts. And for the first time, the robot is {quiet}. |  |  |
| 80 | gallery | Then it shows you every photo from the trip. |  |  |
| 81 | gallery_full | The Viking village. The mammoth. The Neanderthal. The asteroid. The empty {rocks}. |  |  |
| 82 | clock | Squeeze Earth's whole history into one {day}, and people like you show up about {six seconds} before midnight. | 23:59:54 |  |
| 83 | clock2 | Every city, every song, every war you've ever heard of fits inside those six {seconds}. |  |  |
| 84 | chain | But here's the part that hits hardest. Every living thing in your family line, from that slime on the rocks, to the little fish, to your grandparents... |  |  |
| 85 | chain2 | ...survived long enough to pass life on. Not one of them broke the {chain}. |  |  |
| 86 | final | A billion years of survivors. And the newest one in line... is {you}. |  |  |
| 87 | outro | So, which stop would you get off at? Tell me in the comments. | WHICH STOP WOULD YOU CHOOSE? |  |

## Текст RU
| # | Диктор | Плашка |
|---|---|---|
| 1 | Что если ты шагнёшь в машину времени и отправишься на {миллиард} лет в {прошлое}? |  |
| 2 | Пути назад нет. Только одно направление — {вглубь} времени. |  |
| 3 | Машина может остановиться где угодно по дороге. | ОСТАНОВКА ГДЕ УГОДНО |
| 4 | Каждый раз, когда открывается дверь, мир снаружи всё {древнее}, всё страннее и всё меньше готов к тебе. |  |
| 5 | А на последней остановке там даже не будет {воздуха}, которым ты сможешь дышать. |  |
| 6 | Твой единственный спутник — крошечный {робот}. |  |
| 7 | Он не разговаривает. Он только {пищит}. |  |
| 8 | Ты забираешься внутрь. Тянешь {рычаг}. |  |
| 9 | За окном Солнце начинает нестись по небу {задом наперёд}. |  |
| 10 | Быстрее и быстрее, пока дни не сливаются в одно серое {мерцание}. |  |
| 11 | Машина останавливается. {Тысяча} лет назад. | 1 000 ЛЕТ |
| 12 | Первое, что ты замечаешь, — {запах}. Дым от печей, скотина, сырая земля. |  |
| 13 | Твоего города здесь нет. Там, где должна быть твоя улица, — грязная {дорога} и несколько деревянных домов. | ГОРОДА ЕЩЁ НЕТ |
| 14 | На всей планете живёт примерно {триста миллионов} человек. Меньше, чем сегодня в одних только США. | ~300 000 000 ЛЮДЕЙ |
| 15 | Ночью ты поднимаешь голову — и замираешь. |  |
| 16 | Нигде нет электрического света, и {Млечный Путь} тянется через всё небо, как светящаяся река. | НИКАКОЙ ЗАСВЕТКИ |
| 17 | А далеко за океаном прямо сейчас {викинги} уже доплыли до Северной Америки. |  |
| 18 | Учёные датировали дерево, которое они там срубили, — {тысяча двадцать первый} год. | Л'АНС-О-МЕДОУЗ · 1021 |
| 19 | Робот делает снимок. {Пик.} Но ты едва начал. |  |
| 20 | Тысяча лет — крошечная щепка от этого путешествия. Придётся забраться {гораздо} дальше. | 1 000 ЛЕТ = 0,0001% ПУТИ |
| 21 | Десять тысяч лет назад. | 10 000 ЛЕТ |
| 22 | Дверь открывается в {снег}. Последний ледниковый период только-только отступает. |  |
| 23 | И мимо проходит что-то огромное. {Шерстистый мамонт}. |  |
| 24 | Мамонтам до вымирания ещё далеко. Последние доживут на арктическом острове примерно до {четырёх тысяч} лет назад — уже после постройки пирамид. | ОСТРОВ ВРАНГЕЛЯ |
| 25 | И море ниже. Из {Британии} в Европу можно дойти пешком по суше. | ДОГГЕРЛЕНД |
| 26 | Ни городов. Ни письменности. Почти никаких {полей}. | НЕТ ГОРОДОВ|НЕТ ПИСЬМА|НЕТ ПОЛЕЙ |
| 27 | Всего несколько {миллионов} человек на всей планете. Охотятся и собирают. |  |
| 28 | А там, где сейчас Турция, они возводят огромные резные камни. {Гёбекли-Тепе}. | ГЁБЕКЛИ-ТЕПЕ |
| 29 | Он старше Стоунхенджа. Старше пирамид. Старше самой {письменности}. | ГЁБЕКЛИ-ТЕПЕ|СТОУНХЕНДЖ|ПИРАМИДЫ|ПИСЬМЕННОСТЬ |
| 30 | Робот радостно пищит. А ты {замерзаешь}. Обратно внутрь. |  |
| 31 | Пятьдесят тысяч лет назад. | 50 000 ЛЕТ |
| 32 | Ты выходишь в холодный редкий {лес}. И ты здесь не один. |  |
| 33 | Кто-то смотрит на тебя из-за деревьев. Невысокий, крепкий, с широким носом и тяжёлыми надбровьями. |  |
| 34 | {Неандерталец}. | НЕАНДЕРТАЛЕЦ |
| 35 | Прямо сейчас твой вид делит планету как минимум с {двумя} другими видами людей. | САПИЕНС|НЕАНДЕРТАЛЬЦЫ|ДЕНИСОВЦЫ |
| 36 | И вот что странно. Если твои предки не из Африки, то примерно {один-два процента} твоей ДНК, скорее всего, достались тебе от таких, как он. | ~1–2% НЕАНДЕРТАЛЕЦ |
| 37 | Ты машешь рукой. Он не машет в ответ. Он просто {смотрит} — и исчезает. |  |
| 38 | Примерно через десять тысяч лет его народа не {станет}. А ты бы попробовал с ним заговорить? Напиши в комментариях. |  |
| 39 | Миллион лет назад. | 1 МИЛЛИОН ЛЕТ |
| 40 | Жаркая саванна. Высокая трава. Одинокие деревья. |  |
| 41 | Мимо идёт группа. Они похожи на людей — но не на {тебя}. |  |
| 42 | Это {человек прямоходящий}. Твой вид появится только через семьсот тысяч лет. | HOMO ERECTUS |
| 43 | Но посмотри, что они несут. {Огонь.} |  |
| 44 | В пещере в Южной Африке учёные нашли обгоревшие кости и пепел возрастом около {миллиона} лет. | ПЕЩЕРА ВАНДЕРВЕРК |
| 45 | Тёплые ночи. Приготовленная еда. Меньше хищников. Возможно, это самый важный {навык}, который освоила твоя родня. |  |
| 46 | Робот пытается сделать с ними {селфи}. Они не впечатлены. |  |
| 47 | Шестьдесят шесть миллионов лет назад. | 66 МИЛЛИОНОВ ЛЕТ |
| 48 | Влажный горячий воздух. Гигантские папоротники. И звук, будто дышит {грузовик}. |  |
| 49 | {Тираннозавр.} | ТИРАННОЗАВР |
| 50 | Ты замираешь. Его самые большие зубы длиной с {банан}. |  |
| 51 | Даже сутки другие. Земля крутится чуть быстрее, и день длится около {двадцати трёх с половиной} часов. | 1 ДЕНЬ ≈ 23,5 ЧАСА |
| 52 | И тут ты замечаешь на небе новую звезду. Яркую. И она становится всё {ярче}. |  |
| 53 | Это не звезда. Это {астероид} шириной около десяти километров. | ~10 КМ |
| 54 | Когда он ударит в Мексику, исчезнут примерно три вида из четырёх — в том числе все {динозавры}, которые не умеют летать. | ~75% ВИДОВ |
| 55 | Робот пищит очень-очень {быстро}. Ты бежишь. |  |
| 56 | Двести пятьдесят миллионов лет назад. | 250 МИЛЛИОНОВ ЛЕТ |
| 57 | Ты смотришь на карту и понимаешь: все {континенты} куда-то пропали. | СЕГОДНЯ |
| 58 | Они все сжаты в один гигантский суперконтинент. {Пангея}. | ПАНГЕЯ |
| 59 | Снаружи — жаркая сухая {пустыня}. Почти ничто не движется. |  |
| 60 | Ты прибыл сразу после худшей катастрофы в истории Земли — {Великого вымирания}. | ВЕЛИКОЕ ВЫМИРАНИЕ |
| 61 | Гигантские вулканы в Сибири сотни тысяч лет изливали лаву и газ. Примерно девять из десяти видов в море {исчезли}. | ~90% МОРСКИХ ВИДОВ |
| 62 | Но мимо, переваливаясь, проходит выживший. Зверь размером со свинью, с двумя клыками. {Листрозавр}. | ЛИСТРОЗАВР |
| 63 | Это не динозавр. Это дальний родственник {млекопитающих}. Твоя ветка семьи. | ТВОЙ ДАЛЬНИЙ РОДСТВЕННИК |
| 64 | Жизнь здесь почти закончилась. Но {не закончилась}. |  |
| 65 | Пятьсот миллионов лет назад. | 500 МИЛЛИОНОВ ЛЕТ |
| 66 | Ты выходишь — и что-то совсем не так. Нигде нет ничего {зелёного}. |  |
| 67 | Ни травы. Ни деревьев. Даже мха нет. Растения ещё не вышли на {сушу}. | НЕТ ТРАВЫ|НЕТ ДЕРЕВЬЕВ|НЕТ МХА |
| 68 | Только камень, ветер и {тишина}. |  |
| 69 | Вся жизнь — в {океане}. Робот ныряет. |  |
| 70 | Дно кишит {трилобитами}. | ТРИЛОБИТЫ |
| 71 | Главный хищник — {аномалокарис}. Пловец с цепкими клешнями длиной примерно с твоё предплечье. | АНОМАЛОКАРИС |
| 72 | А между камнями снуёт крошечное существо меньше твоего пальца. Именно с таких созданий начался твой {позвоночник}. | РАННЕЕ ХОРДОВОЕ · ~3 СМ |
| 73 | На циферблате: последняя остановка. {Миллиард} лет. | ПОСЛЕДНЯЯ ОСТАНОВКА |
| 74 | Дверь открывается. Солнце кажется чуть {тусклее}. Оно светит слабее, чем сегодня. |  |
| 75 | Луна {ближе}, поэтому на небе она кажется больше. |  |
| 76 | И дни короткие. От рассвета до рассвета — всего около {девятнадцати} часов. | 1 ДЕНЬ ≈ 19 ЧАСОВ |
| 77 | Животных нет. Ни одного. Только скользкие {микробы}, покрывающие камни на мелководье. | МИКРОБНЫЕ МАТЫ |
| 78 | Ты делаешь вдох — и {не можешь}. В воздухе слишком мало кислорода для тебя. | СЛИШКОМ МАЛО КИСЛОРОДА |
| 79 | Ты забираешься обратно. Дверь захлопывается. И впервые робот {молчит}. |  |
| 80 | А потом он показывает тебе все снимки из путешествия. |  |
| 81 | Деревня викингов. Мамонт. Неандерталец. Астероид. Пустые {камни}. |  |
| 82 | Сожми всю историю Земли в одни {сутки} — и люди вроде тебя появятся примерно за {шесть секунд} до полуночи. | 23:59:54 |
| 83 | Каждый город, каждая песня, каждая война, о которой ты слышал, — всё помещается в эти шесть {секунд}. |  |
| 84 | Но вот что бьёт сильнее всего. Каждое живое существо в твоей родословной — от той слизи на камнях до маленькой рыбки и до твоих бабушки с дедушкой... |  |
| 85 | ...прожило достаточно долго, чтобы передать жизнь дальше. Ни одно из них не прервало {цепочку}. |  |
| 86 | Миллиард лет выживших. И самый новый в этой очереди... это {ты}. |  |
| 87 | Так на какой остановке ты бы вышел? Напиши в комментариях. | НА КАКОЙ ОСТАНОВКЕ ТЫ БЫ ВЫШЕЛ? |
