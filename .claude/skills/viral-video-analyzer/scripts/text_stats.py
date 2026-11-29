"""Words-per-minute, question density, 'you' density, numbers density per transcript.
Usage: python3 -I text_stats.py <transcripts_dir>
"""
import os, re, sys

d = sys.argv[1]
for fn in sorted(os.listdir(d)):
    if not fn.endswith(".txt"):
        continue
    L = open(os.path.join(d, fn)).read().splitlines()
    if not L:
        continue
    dur = int(L[0].split("dur=")[1]) or 1
    txt = " ".join(re.sub(r"^\[\d+:\d+\] ", "", l) for l in L[1:])
    words = txt.split()
    if len(words) < 20:
        print(f"{fn[:-4]}\tNO SPEECH (music + on-screen text) -> read dense sheets")
        continue
    you = sum(1 for w in words if re.fullmatch(r"(you|your|you're|yours|ты|тебя|тебе|твой|твоя|твои|вы|ваш)\W*", w.lower()))
    nums = len(re.findall(r"\d", txt))
    hook = " ".join(re.sub(r"^\[\d+:\d+\] ", "", l) for l in L[1:6])
    print(f"{fn[:-4]}\twpm={len(words)/dur*60:.0f}\tquestions/min={txt.count('?')/dur*60:.1f}"
          f"\tyou/min={you/dur*60:.1f}\tdigits/min={nums/dur*60:.1f}\tHOOK: {hook[:220]}")
