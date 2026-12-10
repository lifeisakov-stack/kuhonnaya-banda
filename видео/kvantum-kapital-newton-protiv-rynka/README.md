# Квантум Капитал — «Ньютон против рынка» (пузырь Южных морей, 1720)

- **Файл:** `newton-protiv-rynka-720p.mp4` — 8:08, 1280×720, 35 МБ, голос + музыка + звуки
- **Версия 2 (10.12.2026):** персонажи канала — Рома и Тим ведущими, Ньютон и люди 1720 года в стиле Квантум Капитала (`src/lib/QPerson.tsx`), шапка канала и концовка с аватаркой
- **Версия 3 (10.12.2026):** подача как в шортах канала — Рома и Тим крупно ведущими в персиковой студии (окно с Лондоном, плакат-график, монеты), карточки, субтитры с жёлтыми ключевыми словами, белая шапка канала; 14 сцен + финал
- **Озвучка отдельно:** пересобрать `python3 scripts/voice_only.py` в `production/newton-bubble/` → `out/ozvuchka.mp3`
- **Голос:** Qwen3-TTS 1.7B — эталон VoiceDesign «энергичный бархатный баритон» (`production/newton-bubble/voice_ref/narrator_ref.wav`), клон Base на все 79 реплик, проверка Whisper (`scripts/verify_asr_ru.py`), обработка: highpass 70, +3 дБ 160 Гц, +1,5 дБ 3,2 кГц, deesser, компрессор
- **Сценарий и источники:** `scripts/2026-12-09-kvantum-kapital-newton-bubble.md`; публикация — `upload.md`
- **Пересобрать:** в `production/newton-bubble/` → `python3 scripts/tts_clone.py` → `python3 scripts/timings.py && node scripts/export_cuts.mjs && python3 scripts/music.py` → `bash scripts/render_chunks.sh`
- 1080p (~700 МБ) в git не помещается — рендерится заново командой выше.
