#!/bin/bash
# chunked render (resumable): bash scripts/render_chunks.sh  -> out/last_man_raw.mp4
set -e
TOTAL=$(node -e "const t=require('./src/timings.json');const E={s02:.3,s13:.5,s22:.4,s30:.2,s38:.3,s46:.5,s47:2.5};console.log(t.reduce((a,x)=>a+Math.ceil((x.dur+.35+(E[x.id]||0))*30)+4,0))")
STEP=400
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null; mkdir -p out/chunks; : > out/chunks/list.txt
for ((s=0; s<TOTAL; s+=STEP)); do
  e=$((s+STEP-1)); [ $e -ge $TOTAL ] && e=$((TOTAL-1))
  f=out/chunks/c_$(printf %05d $s).mp4
  echo "file '$(basename $f)'" >> out/chunks/list.txt
  [ -s $f ] && continue
  for try in 1 2 3; do
    npx remotion render out/bundle LastMan $f --frames=$s-$e --browser-executable=/opt/pw-browsers/chromium --concurrency=3 --timeout=180000 --crf=18 --muted --log=error && break
    rm -f $f
  done
  echo "chunk $s-$e done"
done
npx remotion render out/bundle LastMan out/audio.wav --codec=wav --browser-executable=/opt/pw-browsers/chromium --log=error
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -i out/audio.wav -c:v copy -c:a aac -b:a 192k -shortest out/last_man_raw.mp4
echo RENDER_OK
