# shared timing logic (mirrors src/Video.tsx): scene length = narration + 0.35 s + per-line "extra" (script.json), + LEAD frames
import json
FPS, LEAD = 30, 4
SCRIPT = json.load(open('script.json'))
META = {x['id']: x for x in SCRIPT}
EXTRA = {x['id']: x.get('extra', 0) for x in SCRIPT}
T = json.load(open('src/timings.json'))
def frames_of(t):
    import math
    return math.ceil((t['dur'] + 0.35 + EXTRA.get(t['id'], 0)) * FPS) + LEAD
FRAMES = [frames_of(t) for t in T]
starts, acc = {}, 0
for t, fr in zip(T, FRAMES):
    starts[t['id']] = (acc / FPS, fr / FPS)
    acc += fr
TOTAL_FRAMES = acc
