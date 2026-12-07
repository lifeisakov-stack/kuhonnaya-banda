#!/bin/bash
# chunked render (resumable): bash scripts/render_chunks.sh  -> out/video_raw.mp4 + out/video_720p.mp4
# SCALE=0.6667 renders straight to 1280x720 (~2x faster; the 720p file is then just a re-encode)
set -e
TOTAL=$(node -e "const t=require('./src/timings.json');const E=Object.fromEntries(require('./script.json').map(x=>[x.id,x.extra||0]));console.log(t.reduce((a,x)=>a+Math.ceil((x.dur+.35+(E[x.id]||0))*30)+4,0))")
STEP=400
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error >/dev/null; mkdir -p out/chunks; : > out/chunks/list.txt
for ((s=0; s<TOTAL; s+=STEP)); do
  e=$((s+STEP-1)); [ $e -ge $TOTAL ] && e=$((TOTAL-1))
  f=out/chunks/c_$(printf %05d $s).mp4
  echo "file '$(basename $f)'" >> out/chunks/list.txt
  [ -s $f ] && continue
  for try in 1 2 3; do
    npx remotion render out/bundle Main $f --frames=$s-$e --browser-executable=/opt/pw-browsers/chromium --concurrency=3 --timeout=180000 --crf=18 --scale=${SCALE:-1} --muted --log=error && break
    rm -f $f
  done
  echo "chunk $s-$e done"
done
python3 scripts/mix_audio.py
ffmpeg -loglevel error -y -f concat -safe 0 -i out/chunks/list.txt -i out/audio.wav -c:v copy -c:a aac -b:a 192k -shortest out/video_raw.mp4
ffmpeg -loglevel error -y -i out/video_raw.mp4 -vf scale=1280:720 -c:v libx264 -crf 28 -preset medium -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart out/video_720p.mp4
echo RENDER_OK
